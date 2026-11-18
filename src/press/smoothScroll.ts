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

interface ScrollTargetInput {
  scrollY: number;
  targetTop: number;
  offset: number;
  maxScroll: number;
}

/**
 * Where to scroll so the target's top sits just below the nav, clamped to the page. Computed from
 * the real scroll position: Lenis's own idea of it can drift when the page height changes.
 */
export function scrollTargetY({ scrollY, targetTop, offset, maxScroll }: ScrollTargetInput): number {
  return Math.min(Math.max(scrollY + targetTop + offset, 0), Math.max(maxScroll, 0));
}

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
      // Re-measure first: Lenis caches the page height, which grows as fonts and images arrive.
      lenis.resize();
      const y = scrollTargetY({
        scrollY: window.scrollY,
        targetTop: anchor.target.getBoundingClientRect().top,
        offset: navOffset(),
        maxScroll: document.documentElement.scrollHeight - window.innerHeight,
      });
      lenis.scrollTo(y, {
        onComplete: () => {
          history.pushState(null, '', anchor.hash);
          anchor.target.focus({ preventScroll: true });
        },
      });
    };
    document.addEventListener('click', onClick);

    // Keep Lenis's scroll limit in step with the page as fonts, images and content settle;
    // a stale limit stops wheel scrolling short of the bottom.
    const heightWatch = new ResizeObserver(() => lenis.resize());
    heightWatch.observe(document.body);

    // A modal (a proof) holds the page still: stop gliding while it is open.
    const onLock = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    window.addEventListener('press:scroll-lock', onLock);
    // A deep-linked proof opens before this listener exists: honour it now.
    if (document.querySelector('dialog[open]')) lenis.stop();

    return () => {
      window.removeEventListener('press:scroll-lock', onLock);
      heightWatch.disconnect();
      document.removeEventListener('click', onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);
}
