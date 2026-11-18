import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOCK_FALLBACK_EASING, installLockEasing, lockEasingFor } from './lockEasing';

describe('lockEasingFor', () => {
  it('uses the compiled spring where linear() is supported', () => {
    expect(lockEasingFor(true).easing).toMatch(/^linear\(/);
  });

  it('falls back to a similar cubic-bezier elsewhere, keeping the duration', () => {
    const fallback = lockEasingFor(false);
    expect(fallback.easing).toBe(LOCK_FALLBACK_EASING);
    expect(fallback.durationMs).toBe(lockEasingFor(true).durationMs);
  });
});

describe('installLockEasing', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('publishes the easing and duration as CSS variables on the root', () => {
    vi.stubGlobal('CSS', { supports: () => true });
    const root = document.createElement('div');
    installLockEasing(root);
    expect(root.style.getPropertyValue('--lock-ease')).toMatch(/^linear\(/);
    expect(root.style.getPropertyValue('--lock-dur')).toMatch(/^\d+ms$/);
  });

  it('publishes the fallback when linear() is unsupported', () => {
    vi.stubGlobal('CSS', { supports: () => false });
    const root = document.createElement('div');
    installLockEasing(root);
    expect(root.style.getPropertyValue('--lock-ease')).toBe(LOCK_FALLBACK_EASING);
  });
});
