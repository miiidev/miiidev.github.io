import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useTier } from './tier';

const mockMedia = (matches: Record<string, boolean>) =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: matches[query] ?? false, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );

describe('useTier', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is calm when reduced motion is preferred', () => {
    mockMedia({ '(prefers-reduced-motion: reduce)': true });
    expect(renderHook(() => useTier()).result.current).toBe('calm');
  });

  it('is flat without WebGL2 (jsdom has none), even on a fine pointer', () => {
    mockMedia({ '(pointer: fine)': true });
    expect(renderHook(() => useTier()).result.current).toBe('flat');
  });
});
