import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import ComposingStick from './ComposingStick';

const mockMedia = (matches: Record<string, boolean>) =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: matches[query] ?? false, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );

describe('ComposingStick', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is the page h1, named by the real text', () => {
    mockMedia({});
    render(<ComposingStick text="Ahmad Syahmi" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Ahmad Syahmi' })).toBeInTheDocument();
  });

  it('sets one decorative sort per letter, grouped by word, in reading order', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text="Ahmad Syahmi" />);
    const sorts = Array.from(container.querySelectorAll<HTMLElement>('[data-sort]'));
    expect(sorts.map((s) => s.textContent).join('')).toBe('AhmadSyahmi');
    expect(sorts.map((s) => s.style.getPropertyValue('--i'))).toEqual(sorts.map((_, i) => String(i)));
    expect(container.querySelectorAll('[data-word]')).toHaveLength(2);
    expect(sorts[0].closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('draws the stick (rail, fixed knee, sliding knee) and the inking roller as decoration', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text="Ahmad Syahmi" />);
    for (const part of ['rail', 'knee-fixed', 'knee-slide', 'roller']) {
      const el = container.querySelector(`[data-stick="${part}"]`);
      expect(el, part).not.toBeNull();
      expect(el!.closest('[aria-hidden="true"]'), part).not.toBeNull();
    }
  });

  it('publishes the timeline as CSS variables for the keyframes', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text="Ahmad Syahmi" />);
    const stick = container.querySelector<HTMLElement>('.composing-stick')!;
    for (const v of ['--drop-stagger', '--knee-delay', '--ink-delay', '--ink-duration', '--n']) {
      expect(stick.style.getPropertyValue(v), v).not.toBe('');
    }
  });

  it('plays on load, except in the calm tier, where the name is printed from the start', () => {
    mockMedia({});
    const { container, unmount } = render(<ComposingStick text="Ahmad Syahmi" />);
    expect(container.querySelector('.composing-stick')).toHaveAttribute('data-play', 'true');
    unmount();

    mockMedia({ '(prefers-reduced-motion: reduce)': true });
    const calm = render(<ComposingStick text="Ahmad Syahmi" />);
    expect(calm.container.querySelector('.composing-stick')).toHaveAttribute('data-play', 'false');
  });
});

describe('ComposingStick edge cases', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders an empty heading safely for empty text', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text="" />);
    expect(container.querySelector('h1')).not.toBeNull();
    expect(container.querySelectorAll('[data-sort]')).toHaveLength(0);
  });

  it('keeps accented letters as one sort', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text={'Jose\u0301'} />);
    expect(container.querySelectorAll('[data-sort]')).toHaveLength(4);
  });

  it('gives each sort its position across its word, for the stacked phone layout', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text="Ab Cd" />);
    const at = Array.from(container.querySelectorAll<HTMLElement>('[data-sort]')).map((s) => s.style.getPropertyValue('--in-word'));
    expect(at).toEqual(['0', '0.5', '0', '0.5']);
  });

  it('never replays a printed line when reduced motion is switched off mid-visit', () => {
    const listeners: (() => void)[] = [];
    let reduced = true;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
          addEventListener: (_: string, cb: () => void) => listeners.push(cb),
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    );
    const { container } = render(<ComposingStick text="Ahmad Syahmi" />);
    expect(container.querySelector('.composing-stick')).toHaveAttribute('data-play', 'false');
    act(() => {
      reduced = false;
      listeners.forEach((cb) => cb());
    });
    expect(container.querySelector('.composing-stick')).toHaveAttribute('data-play', 'false');
  });

  it('sets its own lock duration, independent of the root variable', () => {
    mockMedia({});
    const { container } = render(<ComposingStick text="Ahmad" />);
    expect(container.querySelector<HTMLElement>('.composing-stick')!.style.getPropertyValue('--lock-dur')).toMatch(/^\d+ms$/);
  });
});
