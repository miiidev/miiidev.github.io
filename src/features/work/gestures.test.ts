import { afterEach, describe, expect, it, vi } from 'vitest';
import { shouldDismiss, withViewTransition } from './gestures';

describe('shouldDismiss', () => {
  it('dismisses after a long enough drag down', () => {
    expect(shouldDismiss({ dy: 160, ms: 600 })).toBe(true);
  });

  it('dismisses a quick flick even if short', () => {
    expect(shouldDismiss({ dy: 60, ms: 80 })).toBe(true);
  });

  it('springs back for a short, slow drag, or any drag upward', () => {
    expect(shouldDismiss({ dy: 60, ms: 600 })).toBe(false);
    expect(shouldDismiss({ dy: -200, ms: 100 })).toBe(false);
  });
});

describe('withViewTransition', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  const mockReduced = (reduced: boolean) =>
    vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ matches: reduced && q.includes('reduce') }) as MediaQueryList);

  it('runs the update inside a view transition where supported', () => {
    mockReduced(false);
    const start = vi.fn((cb: () => void) => cb());
    Object.assign(document, { startViewTransition: start });
    const update = vi.fn();
    withViewTransition(update);
    expect(start).toHaveBeenCalled();
    expect(update).toHaveBeenCalled();
  });

  it('just runs the update without support, or under reduced motion', () => {
    mockReduced(false);
    const update = vi.fn();
    withViewTransition(update);
    expect(update).toHaveBeenCalledTimes(1);

    mockReduced(true);
    const start = vi.fn();
    Object.assign(document, { startViewTransition: start });
    withViewTransition(update);
    expect(start).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(2);
  });
});
