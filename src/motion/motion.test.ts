import { afterEach, describe, expect, it, vi } from 'vitest';
import { anchorTarget, scrollTargetY } from './anchors';
import { readEnvironment, shouldSmoothScroll } from './environment';
import { splitWords } from './words';

describe('shouldSmoothScroll', () => {
  it('runs on a fine pointer when motion is allowed', () => {
    expect(shouldSmoothScroll({ finePointer: true, reducedMotion: false })).toBe(true);
  });

  it('never runs on touch, where native scrolling is already inertial', () => {
    expect(shouldSmoothScroll({ finePointer: false, reducedMotion: false })).toBe(false);
  });

  it('never runs when the visitor prefers reduced motion', () => {
    expect(shouldSmoothScroll({ finePointer: true, reducedMotion: true })).toBe(false);
  });
});

describe('readEnvironment', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reads pointer and motion preferences from media queries', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ matches: q === '(pointer: fine)' }) as MediaQueryList);
    expect(readEnvironment()).toEqual({ finePointer: true, reducedMotion: false });
  });
});

describe('scrollTargetY', () => {
  it('puts the target just below the header, from the real scroll position', () => {
    expect(scrollTargetY({ scrollY: 1000, targetTop: 500, offset: -64, maxScroll: 5000 })).toBe(1436);
  });

  it('clamps to the bottom of the page', () => {
    expect(scrollTargetY({ scrollY: 2977, targetTop: 531, offset: -64, maxScroll: 2977 })).toBe(2977);
  });

  it('never goes above the top', () => {
    expect(scrollTargetY({ scrollY: 0, targetTop: 10, offset: -64, maxScroll: 5000 })).toBe(0);
  });
});

describe('anchorTarget', () => {
  const click = (el: Element, init: MouseEventInit = {}) => {
    const e = new MouseEvent('click', { bubbles: true, button: 0, ...init });
    Object.defineProperty(e, 'target', { value: el });
    return e;
  };

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('finds the section an in-page link points at', () => {
    document.body.innerHTML = '<a href="#work"><span>Work</span></a><section id="work"></section>';
    const hit = anchorTarget(click(document.querySelector('span') as Element));
    expect(hit?.hash).toBe('#work');
    expect(hit?.target.id).toBe('work');
  });

  it('leaves case-study links, missing targets and modified clicks to the browser', () => {
    document.body.innerHTML = '<a id="a" href="#work/rikugan"></a><a id="b" href="#nowhere"></a><a id="c" href="#work"></a><section id="work"></section>';
    expect(anchorTarget(click(document.getElementById('a') as Element))).toBeNull();
    expect(anchorTarget(click(document.getElementById('b') as Element))).toBeNull();
    expect(anchorTarget(click(document.getElementById('c') as Element, { metaKey: true }))).toBeNull();
  });
});

describe('splitWords', () => {
  it('splits on any whitespace and keeps punctuation on its word', () => {
    expect(splitWords('  I build   AI-powered,\nsecure apps. ')).toEqual(['I', 'build', 'AI-powered,', 'secure', 'apps.']);
  });

  it('gives nothing for blank text', () => {
    expect(splitWords('   ')).toEqual([]);
  });
});
