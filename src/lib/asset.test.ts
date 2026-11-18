import { describe, expect, it } from 'vitest';
import { asset } from './asset';

describe('asset', () => {
  it('joins a path to the deploy base without doubling slashes', () => {
    expect(asset('/assets/a.webp')).toBe(`${import.meta.env.BASE_URL}assets/a.webp`);
    expect(asset('assets/a.webp')).toBe(`${import.meta.env.BASE_URL}assets/a.webp`);
  });
});
