export interface MotionEnvironment {
  finePointer: boolean;
  reducedMotion: boolean;
}

const matches = (query: string) => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches;

export function readEnvironment(): MotionEnvironment {
  return {
    finePointer: matches('(pointer: fine)'),
    reducedMotion: matches('(prefers-reduced-motion: reduce)'),
  };
}

/** Inertial scrolling only where it helps: a mouse or trackpad, with motion allowed. Touch is already inertial. */
export function shouldSmoothScroll({ finePointer, reducedMotion }: MotionEnvironment): boolean {
  return finePointer && !reducedMotion;
}

/** Pointer-following effects (magnetic buttons) need a hovering pointer and motion allowed. */
export const shouldFollowPointer = shouldSmoothScroll;
