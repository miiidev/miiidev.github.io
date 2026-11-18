import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { hashTarget, useInitialHashScroll } from './hashScroll';

describe('hashTarget', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('finds the element a hash names, including encoded ids', () => {
    document.body.innerHTML = '<section id="work"></section><section id="a b"></section>';
    expect(hashTarget('#work')?.id).toBe('work');
    expect(hashTarget('#a%20b')?.id).toBe('a b');
  });

  it('returns null for an empty, missing, or malformed hash', () => {
    expect(hashTarget('')).toBeNull();
    expect(hashTarget('#')).toBeNull();
    expect(hashTarget('#nowhere')).toBeNull();
    expect(hashTarget('#%E0%A4%A')).toBeNull();
  });
});

describe('useInitialHashScroll', () => {
  afterEach(() => {
    history.replaceState(null, '', '/');
    document.body.innerHTML = '';
  });

  it('scrolls the hash target into view once the page has rendered', () => {
    document.body.innerHTML = '<section id="toolkit"></section>';
    const scroll = vi.fn();
    document.getElementById('toolkit')!.scrollIntoView = scroll;
    history.replaceState(null, '', '/#toolkit');
    renderHook(() => useInitialHashScroll());
    expect(scroll).toHaveBeenCalledWith({ block: 'start' });
  });

  it('moves focus to the target, as a native fragment jump would', () => {
    document.body.innerHTML = '<section id="story" tabindex="-1"></section>';
    document.getElementById('story')!.scrollIntoView = vi.fn();
    history.replaceState(null, '', '/#story');
    renderHook(() => useInitialHashScroll());
    expect(document.activeElement?.id).toBe('story');
  });

  it('leaves a reload to the browser scroll restoration', () => {
    document.body.innerHTML = '<section id="toolkit"></section>';
    const scroll = vi.fn();
    document.getElementById('toolkit')!.scrollIntoView = scroll;
    history.replaceState(null, '', '/#toolkit');
    vi.spyOn(performance, 'getEntriesByType').mockReturnValue([{ type: 'reload' }] as unknown as PerformanceEntryList);
    renderHook(() => useInitialHashScroll());
    expect(scroll).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
