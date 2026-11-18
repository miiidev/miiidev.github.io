import { useEffect } from 'react';
import Lenis from 'lenis';

interface Environment {
  finePointer: boolean;
  reducedMotion: boolean;
}

/** Height of the sticky desktop nav; anchor targets land just below it. */
const DESKTOP_NAV_OFFSET_PX = 48;

/** Inertial scrolling only where it helps: a mouse or trackpad, with motion allowed. */
export function shouldSmoothScroll({ finePointer, reducedMotion }: Environment): boolean {
  return finePointer && !reducedMotion;
}

function readEnvironment(): Environment {
  return {
    finePointer: window.matchMedia('(pointer: fine)').matches,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}

const navOffset = () => (window.matchMedia('(min-width: 48rem)').matches ? -DESKTOP_NAV_OFFSET_PX : 0);

const isPlainClick = (e: MouseEvent) =>
  !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** The in-page element an anchor click points at, or null for anything else. */
export function anchorTarget(e: MouseEvent): { hash: string; target: HTMLElement } | null {
  if (!isPlainClick(e) || !(e.target instanceof Element)) return null;
  const hash = e.target.closest('a[href^="#"]')?.getAttribute('href');
  const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  return hash && target ? { hash, target } : null;
}

/**
 * Starts Lenis for the page when the environment allows it; native scrolling otherwise.
 * In-page links glide with Lenis, then update the URL and move focus to the target, as a
 * native fragment jump would.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    if (!shouldSmoothScroll(readEnvironment())) return;
    const lenis = new Lenis();

    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });

    const onClick = (e: MouseEvent) => {
      const anchor = anchorTarget(e);
      if (!anchor) return;
      e.preventDefault();
      lenis.scrollTo(anchor.target, {
        offset: navOffset(),
        onComplete: () => {
          history.pushState(null, '', anchor.hash);
          anchor.target.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);
}
