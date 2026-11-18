import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';
import { useRef } from 'react';
import { useFontReady, useOnScreen } from './scene';

describe('useFontReady', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('turns ready once the font loads', async () => {
    Object.defineProperty(document, 'fonts', { value: { load: () => Promise.resolve([]) }, configurable: true });
    const { result } = renderHook(() => useFontReady('800 16px "X"'));
    expect(result.current).toBe(false);
    await act(async () => {});
    expect(result.current).toBe(true);
  });

  it('turns ready after a timeout if the font never arrives', async () => {
    vi.useFakeTimers();
    Object.defineProperty(document, 'fonts', { value: { load: () => new Promise(() => {}) }, configurable: true });
    const { result } = renderHook(() => useFontReady('800 16px "X"'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(result.current).toBe(true);
  });
});

describe('useOnScreen', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reports now and ever: ever stays true once seen', () => {
    let report: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: typeof report) {
          report = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    let seen = { now: false, ever: false };
    function Probe() {
      const ref = useRef<HTMLDivElement>(null);
      seen = useOnScreen(ref);
      return <div ref={ref} />;
    }
    render(<Probe />);
    expect(seen).toEqual({ now: false, ever: false });
    act(() => report([{ isIntersecting: true }]));
    expect(seen).toEqual({ now: true, ever: true });
    act(() => report([{ isIntersecting: false }]));
    expect(seen).toEqual({ now: false, ever: true });
  });
});
