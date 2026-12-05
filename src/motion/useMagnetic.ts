import { useEffect, useRef } from 'react';
import { MagneticSolver, type MagneticOptions } from '@scrollcraft/core';
import { readEnvironment, shouldFollowPointer } from './environment';

/**
 * Zero-rerender spring magnetic pull via ScrollCraft's MagneticSolver.
 * Strictly gated to fine-pointer desktop devices with motion enabled.
 */
export function useMagnetic<T extends HTMLElement>(options?: MagneticOptions) {
  const ref = useRef<T>(null);
  const strength = options?.strength ?? 0.22;
  const radius = options?.radius ?? 90;
  const stiffness = options?.stiffness ?? 260;
  const damping = options?.damping ?? 22;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!shouldFollowPointer(readEnvironment())) return;
    if (typeof window !== 'undefined' && !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;

    const solver = new MagneticSolver(el, { strength, radius, stiffness, damping });
    return () => solver.destroy();
  }, [strength, radius, stiffness, damping]);

  return ref;
}
