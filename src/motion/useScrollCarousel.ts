import { useCallback, useEffect, useRef, useState } from 'react';
import { readEnvironment } from './environment';
import { scrollPosition, useEngine } from './engine';
import { runWhileVisible } from './ticking';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

interface CardMetrics {
  top: number;
  height: number;
  stickyTop: number;
}

/**
 * Scroll-driven cascading card stack powered by ScrollCraft's InertiaEngine + shared ticker.
 * Each sticky card cascades smoothly over the previous one with GPU-composited scale/depth
 * while keeping zero React re-renders during scroll.
 */
export function useScrollCarousel(count: number) {
  const stackRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const metricsRef = useRef<CardMetrics[]>([]);
  const engine = useEngine();

  useEffect(() => {
    const stack = stackRef.current;
    const track = trackRef.current;
    if (!stack || !track) return;

    const cards = Array.from(track.querySelectorAll<HTMLLIElement>('.project-card'));
    if (cards.length === 0) return;

    const resetStyles = () => {
      for (const card of cards) {
        card.style.removeProperty('--cascade-scale');
        card.style.removeProperty('--cascade-y');
        card.style.removeProperty('--cascade-opacity');
      }
    };

    const measure = () => {
      const listTop = track.getBoundingClientRect().top + window.scrollY;
      metricsRef.current = cards.map((card) => {
        const computedTop = Number.parseFloat(getComputedStyle(card).top) || 100;
        return {
          top: listTop + card.offsetTop,
          height: Math.max(1, card.offsetHeight),
          stickyTop: computedTop,
        };
      });
    };

    if (readEnvironment().reducedMotion) {
      resetStyles();
      measure();
      return;
    }

    let lastY = -1;
    let currentY = 0;

    const stop = runWhileVisible(stack, {
      measure,
      update: () => {
        currentY = scrollPosition(engine);
      },
      render: () => {
        if (Math.abs(currentY - lastY) < 0.5) return;
        lastY = currentY;

        const metrics = metricsRef.current;
        if (metrics.length !== cards.length) return;

        let nextActive = 0;
        const focusLine = currentY + window.innerHeight * 0.42;

        for (let i = 0; i < cards.length; i++) {
          if (metrics[i].top <= focusLine) {
            nextActive = i;
          }

          // Accumulate how far subsequent cards have slid over card `i`
          let depth = 0;
          for (let j = i + 1; j < cards.length; j++) {
            const next = metrics[j];
            const distToPin = next.top - currentY - next.stickyTop;
            const span = Math.max(220, metrics[i].height * 0.85);
            const cover = clamp(1 - distToPin / span, 0, 1);
            depth += cover * (j === i + 1 ? 1 : 0.65);
          }

          const scale = 1 - Math.min(depth, 1.8) * 0.04;
          const yShift = -Math.min(depth, 1.8) * 6;
          const opacity = 1 - Math.min(depth, 1.8) * 0.14;

          cards[i].style.setProperty('--cascade-scale', scale.toFixed(4));
          cards[i].style.setProperty('--cascade-y', `${yShift.toFixed(2)}px`);
          cards[i].style.setProperty('--cascade-opacity', opacity.toFixed(3));
        }

        if (nextActive !== activeRef.current) {
          activeRef.current = nextActive;
          setActiveIndex(nextActive);
        }
      },
    });

    measure();

    return () => {
      stop();
      resetStyles();
    };
  }, [count, engine]);

  const goTo = useCallback(
    (index: number, { onlyIfVisible = false }: { onlyIfVisible?: boolean } = {}) => {
      const clamped = clamp(index, 0, Math.max(0, count - 1));
      const stack = stackRef.current;
      const track = trackRef.current;
      if (!stack || !track) return;

      if (onlyIfVisible) {
        const r = stack.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
      }

      const cards = track.querySelectorAll<HTMLLIElement>('.project-card');
      const card = cards[clamped];
      if (!card) return;

      const listTop = track.getBoundingClientRect().top + window.scrollY;
      const stickyTop = Number.parseFloat(getComputedStyle(card).top) || 100;
      const targetY = Math.max(0, listTop + card.offsetTop - stickyTop);

      const lenis = engine?.getLenis();
      if (lenis && !readEnvironment().reducedMotion) {
        lenis.scrollTo(targetY);
      } else if (typeof window.scrollTo === 'function') {
        window.scrollTo({
          top: targetY,
          behavior: readEnvironment().reducedMotion ? 'auto' : 'smooth',
        });
      }

      activeRef.current = clamped;
      setActiveIndex(clamped);
    },
    [count, engine],
  );

  return {
    stackRef,
    trackRef,
    activeIndex,
    goTo,
  };
}
