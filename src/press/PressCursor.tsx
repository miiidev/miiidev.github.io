import { useEffect, useRef } from 'react';
import { cursorModeFor } from './cursor';
import { followStep, type Point } from './follow';
import { useFinePointer, useTier } from './tier';

/** Closer than this (px) on both axes and the follower has arrived; the loop sleeps. */
const ARRIVED_PX = 0.1;

/**
 * A small follower that changes shape with what it is over: a resting sort, a composing caret on
 * links, a pull handle on formes, a grab bracket on sorts. The native cursor always stays visible.
 * Desktop (fine pointer) only, and never in the calm tier.
 */
export default function PressCursor() {
  const tier = useTier();
  const finePointer = useFinePointer();
  if (tier === 'calm' || !finePointer) return null;
  return <Follower />;
}

const arrived = (a: Point, b: Point) => Math.abs(a.x - b.x) < ARRIVED_PX && Math.abs(a.y - b.y) < ARRIVED_PX;

/**
 * Position, mode and visibility are written straight to the element: pointer events arrive far
 * faster than React needs to know about them. The frame loop runs only while catching up.
 */
function Follower() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let target: Point | null = null;
    let hovered: EventTarget | null = null;
    let current: Point = { x: 0, y: 0 };
    let last = 0;
    let frame = 0;

    const place = (p: Point) => {
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    };

    const tick = (now: number) => {
      if (!target) return;
      current = followStep(current, target, now - last);
      last = now;
      place(current);
      frame = arrived(current, target) ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const next = { x: e.clientX, y: e.clientY };
      if (!target) {
        // First sighting: appear under the pointer instead of sweeping in from a corner.
        current = next;
        place(current);
      }
      target = next;
      if (el.dataset.visible !== 'true') el.dataset.visible = 'true';
      // The mode depends only on the element under the pointer: re-read it when that changes.
      // (A pointerover listener can miss the first hover if it attaches late; a move never does.)
      if (e.target !== hovered) {
        hovered = e.target;
        const mode = cursorModeFor(e.target instanceof Element ? e.target : null);
        if (el.dataset.mode !== mode) el.dataset.mode = mode;
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      el.dataset.visible = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="press-cursor" data-mode="rest" data-visible="false"><span className="press-cursor__shape" /></div>;
}
