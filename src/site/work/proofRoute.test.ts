import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { parseProofHash, proofHash, useProofRoute } from './proofRoute';

const slugs = ['autoteambuild', 'rikugan', 'lawcator'] as const;
const flushMicrotasks = () => new Promise<void>((resolve) => queueMicrotask(resolve));

describe('proof addresses', () => {
  it('formats a proof address under #work', () => {
    expect(proofHash('rikugan')).toBe('#work/rikugan');
  });

  it('parses a known proof address, and nothing else', () => {
    expect(parseProofHash('#work/rikugan', slugs)).toBe('rikugan');
    expect(parseProofHash('#work/RIKUGAN', slugs)).toBe('rikugan');
    expect(parseProofHash('#work/unknown', slugs)).toBeNull();
    expect(parseProofHash('#work', slugs)).toBeNull();
    expect(parseProofHash('#story', slugs)).toBeNull();
    expect(parseProofHash('', slugs)).toBeNull();
  });

  it('treats a malformed address as no proof instead of crashing', () => {
    expect(parseProofHash('#work/%E0', slugs)).toBeNull();
    expect(parseProofHash('#work/%', slugs)).toBeNull();
  });
});

describe('useProofRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    history.replaceState(null, '', '/');
    document.body.innerHTML = '';
  });

  it('starts closed, open on a deep link, and closed on a malformed one', () => {
    expect(renderHook(() => useProofRoute(slugs)).result.current.slug).toBeNull();
    history.replaceState(null, '', '/#work/lawcator');
    expect(renderHook(() => useProofRoute(slugs)).result.current.slug).toBe('lawcator');
    history.replaceState(null, '', '/#work/%E0');
    expect(renderHook(() => useProofRoute(slugs)).result.current.slug).toBeNull();
  });

  it('opening pushes the proof address, tagged in history state', () => {
    const push = vi.spyOn(history, 'pushState');
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => result.current.open('rikugan'));
    expect(result.current.slug).toBe('rikugan');
    expect(push).toHaveBeenCalledWith({ proof: 'rikugan' }, '', '#work/rikugan');
  });

  it('a second open of the same proof (double click) pushes nothing more', () => {
    const push = vi.spyOn(history, 'pushState');
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => result.current.open('rikugan'));
    act(() => result.current.open('rikugan'));
    expect(push).toHaveBeenCalledTimes(1);
  });

  it('closing a proof it opened closes at once, then goes Back (after the update)', async () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {});
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => result.current.open('rikugan'));
    act(() => result.current.close());
    expect(result.current.slug).toBeNull();
    expect(back).not.toHaveBeenCalled();
    await flushMicrotasks();
    expect(back).toHaveBeenCalled();
  });

  it('closing a deep-linked proof replaces the address with #work and lands on Work with focus', () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    history.replaceState(null, '', '/#work/rikugan');
    document.body.innerHTML = '<section id="work" tabindex="-1"></section>';
    document.getElementById('work')!.scrollIntoView = vi.fn();
    const back = vi.spyOn(history, 'back');
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => result.current.close());
    expect(back).not.toHaveBeenCalled();
    expect(location.hash).toBe('#work');
    expect(result.current.slug).toBeNull();
    expect(document.activeElement?.id).toBe('work');
    vi.unstubAllGlobals();
  });

  it('closing a proof reached by typing its address replaces it (never goes back to another proof)', () => {
    const back = vi.spyOn(history, 'back');
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => result.current.open('rikugan'));
    act(() => {
      // The visitor edits the address bar to another proof: a new, untagged entry.
      history.pushState(null, '', '/#work/lawcator');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current.slug).toBe('lawcator');
    act(() => result.current.close());
    expect(back).not.toHaveBeenCalled();
    expect(location.hash).toBe('#work');
  });

  it('follows the address when the visitor presses Back or Forward', () => {
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => {
      history.replaceState({ proof: 'autoteambuild' }, '', '/#work/autoteambuild');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.slug).toBe('autoteambuild');
    act(() => {
      history.replaceState(null, '', '/#work');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.slug).toBeNull();
  });

  it('after Back then Forward, closing still goes Back (the entry keeps its tag)', async () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => {});
    const { result } = renderHook(() => useProofRoute(slugs));
    act(() => {
      history.replaceState({ proof: 'rikugan' }, '', '/#work/rikugan');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    act(() => result.current.close());
    await flushMicrotasks();
    expect(back).toHaveBeenCalled();
  });
});
