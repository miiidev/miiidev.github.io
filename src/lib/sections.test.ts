import { describe, expect, it } from 'vitest';
import { getSection, navSections, sections } from './sections';

describe('sections', () => {
  it('orders the page: hero, work, story, toolkit, contact', () => {
    expect(sections.map((s) => s.id)).toEqual(['hero', 'work', 'story', 'toolkit', 'contact']);
  });

  it('puts every section but the hero in the nav, with short labels', () => {
    expect(navSections.map((s) => [s.id, s.navLabel])).toEqual([
      ['work', 'Work'],
      ['story', 'Story'],
      ['toolkit', 'Toolkit'],
      ['contact', 'Talk'],
    ]);
  });

  it('looks up a section by id', () => {
    expect(getSection('toolkit').title).toBe('Toolkit');
  });

  it('throws on an unknown id', () => {
    // @ts-expect-error deliberately invalid
    expect(() => getSection('blog')).toThrow('Unknown section: blog');
  });

  it('is immutable', () => {
    expect(Object.isFrozen(sections)).toBe(true);
    expect(Object.isFrozen(sections[0])).toBe(true);
  });
});
