import { useEffect, useRef, type ReactNode } from 'react';
import { VelocityMarqueeSolver } from '@scrollcraft/core';
import { readEnvironment } from './environment';
import { useEngine } from './engine';
import { runWhileVisible } from './ticking';

interface MarqueeProps {
  /** One run of the content; it is repeated to fill the band. */
  children: ReactNode;
  label: string;
  className?: string;
}

/** Copies of the run in the track: enough to cover a wide screen while the first slides out. */
const COPIES = 4;

/**
 * A band that slides sideways only while the page scrolls, faster as it scrolls faster (ScrollCraft's
 * velocity marquee), and settles when the reader stops: nothing moves on its own.
 * Only the first run is read out; reduced motion holds it still.
 */
export function Marquee({ children, label, className = '' }: MarqueeProps) {
  const bandRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const engine = useEngine();

  useEffect(() => {
    const band = bandRef.current;
    const track = trackRef.current;
    if (!band || !track || readEnvironment().reducedMotion) return;
    const solver = new VelocityMarqueeSolver(track, { baseSpeed: 0, velocityMultiplier: 0.006, maxSpeed: 9 });
    // Without the engine (touch), derive scroll speed in px/s from the native position each frame.
    let lastY = window.scrollY;
    const nativeVelocity = (dt: number) => {
      const y = window.scrollY;
      const v = dt > 0 ? (y - lastY) / dt : 0;
      lastY = y;
      return v;
    };
    const stop = runWhileVisible(band, {
      measure: () => solver.measure(),
      update: (dt) => solver.update(0, engine ? engine.getMetrics().velocity * 60 : nativeVelocity(dt), dt),
      render: () => solver.render(),
      onVisibility: (visible) => solver.setVisible(visible),
    });
    return () => {
      stop();
      solver.destroy();
    };
  }, [engine]);

  return (
    <div ref={bandRef} className={`marquee ${className}`} role="region" aria-label={label}>
      <div ref={trackRef} className="marquee-track">
        {Array.from({ length: COPIES }, (_, i) => (
          <div key={i} className="marquee-run" aria-hidden={i > 0 || undefined}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
