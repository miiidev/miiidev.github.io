import { useEffect, useRef } from 'react';
import { useEngine } from './engine';

const pageProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
};

/** A thin bar that fills with reading progress, written straight to the DOM (no re-renders). */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const engine = useEngine();

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const draw = (progress: number) => {
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };
    if (engine) return engine.subscribe((m) => draw(m.progress));

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => draw(pageProgress()));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [engine]);

  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}
