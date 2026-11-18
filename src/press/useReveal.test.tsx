import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { useReveal } from './reveal';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let observerCallback: Callback | undefined;
const disconnect = vi.fn();

class FakeObserver {
  constructor(cb: Callback) {
    observerCallback = cb;
  }
  observe() {}
  disconnect = disconnect;
}

const mockMedia = (matches: Record<string, boolean>) =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: matches[query] ?? false, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );

function Probe({ top }: { top: number }) {
  const [ref, state] = useReveal<HTMLDivElement>();
  return (
    <div
      ref={(el) => {
        if (el) el.getBoundingClientRect = () => ({ top }) as DOMRect;
        ref.current = el;
      }}
      data-testid="probe"
      data-state={state}
    />
  );
}

describe('useReveal', () => {
  beforeEach(() => {
    observerCallback = undefined;
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    disconnect.mockClear();
  });

  it('arms content below the fold, then sets it once it arrives', () => {
    mockMedia({});
    const { getByTestId } = render(<Probe top={5000} />);
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'armed');
    act(() => observerCallback?.([{ isIntersecting: true }]));
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'set');
    expect(disconnect).toHaveBeenCalled();
  });

  it('ignores non-intersecting reports', () => {
    mockMedia({});
    const { getByTestId } = render(<Probe top={5000} />);
    act(() => observerCallback?.([{ isIntersecting: false }]));
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'armed');
  });

  it('never hides content that is already on screen', () => {
    mockMedia({});
    const { getByTestId } = render(<Probe top={100} />);
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'static');
    expect(observerCallback).toBeUndefined();
  });

  it('never re-hides a set heading when the tier changes later (e.g. a mouse is plugged in)', () => {
    const listeners: (() => void)[] = [];
    let fine = false;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(pointer: fine)' ? fine : false,
          addEventListener: (_: string, cb: () => void) => listeners.push(cb),
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    );
    const { getByTestId } = render(<Probe top={5000} />);
    act(() => observerCallback?.([{ isIntersecting: true }]));
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'set');

    act(() => {
      fine = true;
      listeners.forEach((cb) => cb());
    });
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'set');
  });

  it('releases an armed heading if the visitor switches to reduced motion', () => {
    const listeners: (() => void)[] = [];
    let reduced = false;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
          addEventListener: (_: string, cb: () => void) => listeners.push(cb),
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    );
    const { getByTestId } = render(<Probe top={5000} />);
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'armed');
    act(() => {
      reduced = true;
      listeners.forEach((cb) => cb());
    });
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'static');
  });

  it('stays static under reduced motion', () => {
    mockMedia({ '(prefers-reduced-motion: reduce)': true });
    const { getByTestId } = render(<Probe top={5000} />);
    expect(getByTestId('probe')).toHaveAttribute('data-state', 'static');
  });
});
