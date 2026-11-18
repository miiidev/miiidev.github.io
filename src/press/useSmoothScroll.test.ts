import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

type ScrollOptions = { onComplete: () => void };

const lenis = vi.hoisted(() => ({
  instances: 0,
  destroyed: 0,
  raf: vi.fn(),
  scrollTo: vi.fn<(target: number, options: ScrollOptions) => void>(),
  stop: vi.fn(),
  start: vi.fn(),
}));

vi.mock('lenis', () => ({
  default: class {
    constructor() {
      lenis.instances += 1;
    }
    raf = lenis.raf;
    scrollTo = lenis.scrollTo;
    stop = lenis.stop;
    start = lenis.start;
    resize() {}
    destroy() {
      lenis.destroyed += 1;
    }
  },
}));

import { useSmoothScroll } from './smoothScroll';

const mockMedia = (matches: Record<string, boolean>) =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: matches[query] ?? false }) as MediaQueryList,
  );

const desktop = { '(pointer: fine)': true, '(min-width: 48rem)': true };

describe('useSmoothScroll', () => {
  beforeEach(() => {
    document.body.innerHTML = '<a href="#work">Work</a><a href="https://example.com">Out</a><section id="work" tabindex="-1"></section>';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    lenis.instances = 0;
    lenis.destroyed = 0;
    lenis.raf.mockClear();
    lenis.scrollTo.mockClear();
    lenis.stop.mockClear();
    lenis.start.mockClear();
    document.body.innerHTML = '';
  });

  it('starts Lenis on a fine pointer, drives it every frame, and destroys it on unmount', () => {
    mockMedia(desktop);
    let queued: FrameRequestCallback | undefined;
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      queued = cb;
      return 1;
    });
    const cancel = vi.fn();
    vi.stubGlobal('cancelAnimationFrame', cancel);

    const { unmount } = renderHook(() => useSmoothScroll());
    expect(lenis.instances).toBe(1);
    queued?.(16);
    expect(lenis.raf).toHaveBeenCalledWith(16);

    unmount();
    expect(lenis.destroyed).toBe(1);
    expect(cancel).toHaveBeenCalled();
  });

  it('glides to in-page anchors below the sticky nav, then updates the URL and focus', () => {
    mockMedia(desktop);
    const push = vi.spyOn(history, 'pushState');
    renderHook(() => useSmoothScroll());

    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    document.querySelector('a[href="#work"]')!.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    const [y, options] = lenis.scrollTo.mock.calls[0];
    expect(typeof y).toBe('number');

    options.onComplete();
    expect(push).toHaveBeenCalledWith(null, '', '#work');
    expect(document.activeElement?.id).toBe('work');
  });

  it('leaves external links and modified clicks to the browser', () => {
    mockMedia(desktop);
    renderHook(() => useSmoothScroll());

    const external = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    document.querySelector('a[href^="https"]')!.dispatchEvent(external);
    const newTab = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true });
    document.querySelector('a[href="#work"]')!.dispatchEvent(newTab);

    expect(lenis.scrollTo).not.toHaveBeenCalled();
    expect(external.defaultPrevented).toBe(false);
    expect(newTab.defaultPrevented).toBe(false);
  });

  it('stops gliding while a modal locks the page, and resumes after', () => {
    mockMedia(desktop);
    renderHook(() => useSmoothScroll());
    window.dispatchEvent(new CustomEvent('press:scroll-lock', { detail: true }));
    expect(lenis.stop).toHaveBeenCalled();
    window.dispatchEvent(new CustomEvent('press:scroll-lock', { detail: false }));
    expect(lenis.start).toHaveBeenCalled();
  });

  it('starts paused when a proof is already open (a deep link opens it first)', () => {
    mockMedia(desktop);
    document.body.innerHTML += '<dialog open></dialog>';
    renderHook(() => useSmoothScroll());
    expect(lenis.stop).toHaveBeenCalled();
  });

  it('does nothing on touch devices', () => {
    mockMedia({ '(pointer: fine)': false });
    renderHook(() => useSmoothScroll());
    expect(lenis.instances).toBe(0);
  });

  it('does nothing when reduced motion is preferred', () => {
    mockMedia({ '(pointer: fine)': true, '(prefers-reduced-motion: reduce)': true });
    renderHook(() => useSmoothScroll());
    expect(lenis.instances).toBe(0);
  });
});
