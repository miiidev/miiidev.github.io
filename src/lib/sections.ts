import { personalInfo } from '../data';

export type SectionId = 'hero' | 'work' | 'story' | 'toolkit' | 'contact';

export interface Section {
  readonly id: SectionId;
  /** Visible heading (h1 for the hero, h2 for the rest). */
  readonly title: string;
  /** Short label in the nav. */
  readonly navLabel: string;
}

const define = (section: Section): Section => Object.freeze(section);

export const sections: readonly Section[] = Object.freeze([
  define({ id: 'hero', title: personalInfo.name, navLabel: 'Home' }),
  define({ id: 'work', title: 'Work', navLabel: 'Work' }),
  define({ id: 'story', title: 'Story', navLabel: 'Story' }),
  define({ id: 'toolkit', title: 'Toolkit', navLabel: 'Toolkit' }),
  define({ id: 'contact', title: 'Get in touch', navLabel: 'Talk' }),
]);

export const navSections: readonly Section[] = Object.freeze(sections.filter((s) => s.id !== 'hero'));

export function getSection(id: SectionId): Section {
  const section = sections.find((s) => s.id === id);
  if (!section) throw new Error(`Unknown section: ${id}`);
  return section;
}
