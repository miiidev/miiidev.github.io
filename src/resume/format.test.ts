import { describe, expect, it } from 'vitest';
import { detailLines, displayUrl } from './format';

describe('detailLines', () => {
  it('splits a description into lines without their bullet marks', () => {
    expect(detailLines('• 4.00 CGPA')).toEqual(['4.00 CGPA']);
    expect(detailLines('• One\n- Two\n  Three  ')).toEqual(['One', 'Two', 'Three']);
  });

  it('gives nothing for an empty description', () => {
    expect(detailLines('')).toEqual([]);
    expect(detailLines('  \n ')).toEqual([]);
  });
});

describe('displayUrl', () => {
  it('prints a link as its readable address', () => {
    expect(displayUrl('https://github.com/miiidev/rikugan')).toBe('github.com/miiidev/rikugan');
    expect(displayUrl('https://autoteambuild.my/')).toBe('autoteambuild.my');
    expect(displayUrl('https://www.example.com/a/')).toBe('example.com/a');
  });

  it('leaves anything that is not a web address as it is', () => {
    expect(displayUrl('not a url')).toBe('not a url');
  });
});
