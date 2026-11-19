interface ScrollTargetInput {
  scrollY: number;
  targetTop: number;
  offset: number;
  maxScroll: number;
}

/**
 * Where to scroll so the target's top sits just below the header, clamped to the page. Computed from
 * the real scroll position: the smoother's own idea of it can drift when the page height changes.
 */
export function scrollTargetY({ scrollY, targetTop, offset, maxScroll }: ScrollTargetInput): number {
  return Math.min(Math.max(scrollY + targetTop + offset, 0), Math.max(maxScroll, 0));
}

const isPlainClick = (e: MouseEvent) =>
  !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** The in-page element an anchor click points at, or null for anything else (proof links included). */
export function anchorTarget(e: MouseEvent): { hash: string; target: HTMLElement } | null {
  if (!isPlainClick(e) || !(e.target instanceof Element)) return null;
  const hash = e.target.closest('a[href^="#"]')?.getAttribute('href');
  if (!hash || hash.length < 2 || hash.includes('/')) return null;
  const target = document.getElementById(hash.slice(1));
  return target ? { hash, target } : null;
}

/** The sticky header's height: anchor targets land just below it. */
export const headerOffset = () => -(document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0);
