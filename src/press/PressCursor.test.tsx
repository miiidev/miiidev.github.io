import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import PressCursor from './PressCursor';

const mockMedia = (matches: Record<string, boolean>) =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: matches[query] ?? false, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );

const pointer = (type: 'pointermove', target: Element, pointerType = 'mouse', x = 40, y = 60) => {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  target.dispatchEvent(event);
};

let frames: FrameRequestCallback[] = [];

describe('PressCursor', () => {
  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('renders nothing on touch devices', () => {
    mockMedia({ '(pointer: fine)': false });
    const { container } = render(<PressCursor />);
    expect(container.querySelector('.press-cursor')).toBeNull();
  });

  it('renders nothing under reduced motion', () => {
    mockMedia({ '(pointer: fine)': true, '(prefers-reduced-motion: reduce)': true });
    const { container } = render(<PressCursor />);
    expect(container.querySelector('.press-cursor')).toBeNull();
  });

  it('appears under the mouse and takes the shape of what it is over', () => {
    mockMedia({ '(pointer: fine)': true });
    const { container } = render(
      <>
        <PressCursor />
        <a href="#x" id="link">
          Link
        </a>
        <div data-cursor="grab" id="sort" />
      </>,
    );
    const cursor = container.querySelector<HTMLElement>('.press-cursor')!;
    expect(cursor).toHaveAttribute('aria-hidden', 'true');
    expect(cursor).toHaveAttribute('data-visible', 'false');

    const link = container.querySelector('#link')!;
    act(() => pointer('pointermove', link));
    expect(cursor).toHaveAttribute('data-visible', 'true');
    expect(cursor).toHaveAttribute('data-mode', 'caret');
    // First sighting: placed under the pointer, no sweep from a corner.
    expect(cursor.style.transform).toBe('translate3d(40px, 60px, 0)');

    act(() => pointer('pointermove', container.querySelector('#sort')!));
    expect(cursor).toHaveAttribute('data-mode', 'grab');

    act(() => {
      document.documentElement.dispatchEvent(new MouseEvent('pointerleave'));
    });
    expect(cursor).toHaveAttribute('data-visible', 'false');
  });

  it('eases toward a new position and stops its frame loop once it arrives', () => {
    mockMedia({ '(pointer: fine)': true });
    const { container } = render(<PressCursor />);
    const cursor = container.querySelector<HTMLElement>('.press-cursor')!;
    act(() => pointer('pointermove', document.body, 'mouse', 0, 0));
    act(() => pointer('pointermove', document.body, 'mouse', 100, 0));

    const tick = frames.shift()!;
    act(() => tick(performance.now() + 16));
    const x = Number(/translate3d\(([\d.]+)px/.exec(cursor.style.transform)?.[1]);
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(100);

    // A long gap lands it on the target, and no further frame is requested.
    const next = frames.shift()!;
    act(() => next(performance.now() + 10_000));
    expect(cursor.style.transform).toBe('translate3d(100px, 0px, 0)');
    expect(frames).toHaveLength(0);
  });

  it('ignores touch input even on a hybrid device', () => {
    mockMedia({ '(pointer: fine)': true });
    const { container } = render(<PressCursor />);
    act(() => pointer('pointermove', document.body, 'touch'));
    expect(container.querySelector('.press-cursor')).toHaveAttribute('data-visible', 'false');
  });

  it('removes its listeners and cancels its frame on unmount', () => {
    mockMedia({ '(pointer: fine)': true });
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = render(<PressCursor />);
    unmount();
    const removed = remove.mock.calls.map(([type]) => type);
    expect(removed).toContain('pointermove');
    expect(cancelAnimationFrame).toHaveBeenCalled();
  });
});
