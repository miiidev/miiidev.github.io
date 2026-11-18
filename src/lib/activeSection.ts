import { useEffect, useState } from 'react';

export interface SectionEntry {
  id: string;
  isIntersecting: boolean;
}

export interface PageScroll {
  scrollY: number;
  viewportHeight: number;
  scrollHeight: number;
}

const BOTTOM_TOLERANCE_PX = 2;

/** The section entering the reading band wins; exits alone never change it; unknown ids are ignored. */
export function nextActive<T extends string>(current: T, entries: readonly SectionEntry[], ids: readonly T[]): T {
  return entries.reduce<T>(
    (found, { id, isIntersecting }) => (isIntersecting && (ids as readonly string[]).includes(id) ? (id as T) : found),
    current,
  );
}

/** True when the page cannot scroll further down (and could scroll at all). */
export function isAtBottom({ scrollY, viewportHeight, scrollHeight }: PageScroll): boolean {
  return scrollHeight > viewportHeight && scrollY + viewportHeight >= scrollHeight - BOTTOM_TOLERANCE_PX;
}

/** A thin band across the upper middle of the viewport: a section is active while its top part crosses it. */
const READING_BAND = '-35% 0px -60% 0px';

const readPageScroll = (): PageScroll => ({
  scrollY: window.scrollY,
  viewportHeight: window.innerHeight,
  scrollHeight: document.documentElement.scrollHeight,
});

/**
 * Tracks which section the reader is in. The last section is forced active at the bottom of the
 * page, because a short final section may never reach the reading band.
 */
export function useActiveSection<T extends string>(ids: readonly [T, ...T[]]): T {
  const [active, setActive] = useState<T>(ids[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        setActive((current) =>
          nextActive(current, entries.map((e) => ({ id: e.target.id, isIntersecting: e.isIntersecting })), ids),
        );
      },
      { rootMargin: READING_BAND },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (isAtBottom(readPageScroll())) setActive(ids[ids.length - 1]);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [ids]);

  return active;
}
