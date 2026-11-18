import { useEffect } from 'react';

/** The element a URL hash points at, or null. Handles encoded ids. */
export function hashTarget(hash: string): HTMLElement | null {
  if (hash.length < 2) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

const isReload = () =>
  (performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';

/**
 * Deep links (/#toolkit) arrive before React has rendered the target, so the browser's own jump
 * finds nothing. Once the page has rendered, jump there and move focus, as a native fragment jump
 * would (scroll-padding still applies). A reload keeps the browser's own scroll restoration.
 */
export function useInitialHashScroll(): void {
  useEffect(() => {
    if (isReload()) return;
    const target = hashTarget(window.location.hash);
    target?.scrollIntoView({ block: 'start' });
    target?.focus({ preventScroll: true });
  }, []);
}
