import { LOCK, springEasing } from './spring';

/** For browsers without CSS linear(): an exponential ease-out with the same firm stop. */
export const LOCK_FALLBACK_EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';

export function lockEasingFor(supportsLinear: boolean): { easing: string; durationMs: number } {
  const spring = springEasing(LOCK);
  return { easing: supportsLinear ? spring.easing : LOCK_FALLBACK_EASING, durationMs: spring.durationMs };
}

const supportsLinearEasing = () =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('transition-timing-function', 'linear(0, 1)');

/** Publishes the LOCK spring once, as --lock-ease and --lock-dur on the root element. */
export function installLockEasing(root: HTMLElement = document.documentElement): void {
  const { easing, durationMs } = lockEasingFor(supportsLinearEasing());
  root.style.setProperty('--lock-ease', easing);
  root.style.setProperty('--lock-dur', `${durationMs}ms`);
}
