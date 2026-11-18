import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';
import { useActiveSection } from './activeSection';

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

const observers: { callback: Callback; observed: Element[]; disconnect: ReturnType<typeof vi.fn> }[] = [];

class FakeObserver {
  observed: Element[] = [];
  disconnect = vi.fn();
  callback: Callback;
  constructor(callback: Callback) {
    this.callback = callback;
    observers.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
}

const ids = ['hero', 'work', 'story'] as const;

function Sections() {
  return (
    <>
      {ids.map((id) => (
        <section key={id} id={id} />
      ))}
    </>
  );
}

describe('useActiveSection', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    observers.length = 0;
  });

  it('starts on the first section and observes every section element', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    render(<Sections />);
    const { result } = renderHook(() => useActiveSection(ids));
    expect(result.current).toBe('hero');
    expect(observers[0].observed.map((el) => el.id)).toEqual(['hero', 'work', 'story']);
  });

  it('follows the section entering the reading band', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    render(<Sections />);
    const { result } = renderHook(() => useActiveSection(ids));
    act(() => {
      observers[0].callback([{ target: document.getElementById('story')!, isIntersecting: true }]);
    });
    expect(result.current).toBe('story');
  });

  it('disconnects on unmount', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    render(<Sections />);
    const { unmount } = renderHook(() => useActiveSection(ids));
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
