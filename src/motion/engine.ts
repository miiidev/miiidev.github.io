import { useEffect, useSyncExternalStore } from 'react';
import { InertiaEngine } from '@scrollcraft/core';
import { anchorTarget, headerOffset, scrollTargetY } from './anchors';
import { readEnvironment, shouldSmoothScroll } from './environment';

/** A modal (a case study) holds the page still while it is open. */
export const SCROLL_LOCK_EVENT = 'site:scroll-lock';

export const lockScroll = (locked: boolean) =>
  window.dispatchEvent(new CustomEvent<boolean>(SCROLL_LOCK_EVENT, { detail: locked }));

/*
 * One ScrollCraft inertia engine for the page, or none (touch, reduced motion). Kept outside React so
 * every motion hook reads the same engine without re-rendering the tree when it starts.
 */
let current: InertiaEngine | null = null;
const listeners = new Set<() => void>();

const setEngine = (next: InertiaEngine | null) => {
  current = next;
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getEngine = () => current;

/** The engine, for hooks that read smoothed scroll and velocity. Null means native scrolling. */
export const useEngine = () => useSyncExternalStore(subscribe, getEngine, () => null);

/** The scroll position the page is drawn at: the engine's smoothed value, or the native one. */
export const scrollPosition = (engine: InertiaEngine | null) => engine?.getMetrics().scroll ?? window.scrollY;

function glideToAnchors(engine: InertiaEngine) {
  const onClick = (e: MouseEvent) => {
    const anchor = anchorTarget(e);
    if (!anchor) return;
    e.preventDefault();
    // Re-measure first: the page grows as fonts and images arrive.
    engine.resize();
    const y = scrollTargetY({
      scrollY: window.scrollY,
      targetTop: anchor.target.getBoundingClientRect().top,
      offset: headerOffset(),
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
    });
    engine.getLenis()?.scrollTo(y, {
      onComplete: () => {
        history.pushState(null, '', anchor.hash);
        anchor.target.focus({ preventScroll: true });
      },
    });
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

function followLocks(engine: InertiaEngine) {
  const onLock = (e: Event) => ((e as CustomEvent<boolean>).detail ? engine.stop() : engine.start());
  window.addEventListener(SCROLL_LOCK_EVENT, onLock);
  // A deep-linked case study opens before this listener exists: honour it now.
  if (document.querySelector('dialog[open]')) engine.stop();
  return () => window.removeEventListener(SCROLL_LOCK_EVENT, onLock);
}

/**
 * Starts ScrollCraft's inertia engine where the environment allows it. In-page links glide, then
 * update the URL and move focus, as a native fragment jump would.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    if (!shouldSmoothScroll(readEnvironment())) return;
    const engine = new InertiaEngine({ lerp: 0.1 });
    engine.init();
    // ScrollCraft turns restoration off; a reload should still land where the reader was.
    history.scrollRestoration = 'auto';

    // Keep the scroll limit in step with the page; a stale limit stops the wheel short of the bottom.
    const heightWatch = new ResizeObserver(() => engine.resize());
    heightWatch.observe(document.body);
    const detachAnchors = glideToAnchors(engine);
    const detachLocks = followLocks(engine);
    setEngine(engine);

    return () => {
      setEngine(null);
      detachLocks();
      detachAnchors();
      heightWatch.disconnect();
      engine.destroy();
    };
  }, []);
}
