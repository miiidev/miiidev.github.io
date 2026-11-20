import { describe, expect, it } from 'vitest';
import { achievements, education, experience, personalInfo, projects } from '../data';
import { aboutFacts, allSkills, featuredProject, formatPeriod, milestones, NAV, periodEnd, periodStart } from './content';

describe('aboutFacts', () => {
  it('lists every experience, education and achievement entry', () => {
    expect(aboutFacts()).toHaveLength(experience.length + education.length + achievements.length);
  });

  it('drops bullet marks and empty details', () => {
    const facts = aboutFacts();
    expect(facts.every((f) => !f.detail?.startsWith('•'))).toBe(true);
    expect(facts.every((f) => f.detail === undefined || f.detail.length > 0)).toBe(true);
  });
});

describe('featuredProject', () => {
  it('is a live project when there is one', () => {
    expect(projects).toContain(featuredProject);
    if (projects.some((p) => p.state === 'live')) expect(featuredProject.state).toBe('live');
  });
});

describe('allSkills', () => {
  it('lists every skill once, in data order', () => {
    const expected = personalInfo.skills.flatMap((g) => g.items.map((s) => s.name));
    expect(allSkills).toEqual(expected);
    expect(new Set(allSkills).size).toBe(allSkills.length);
  });
});

describe('NAV', () => {
  it('points at in-page anchors', () => {
    expect(NAV.every((n) => n.href.startsWith('#'))).toBe(true);
  });
});

describe('periodStart and periodEnd', () => {
  it('read month-precise ends of a range', () => {
    expect(periodStart('Jul 2025 - Jun 2026')).toBe(2025 * 12 + 6);
    expect(periodEnd('Jul 2025 - Jun 2026')).toBe(2026 * 12 + 5);
    expect(periodStart('August 2026 - September 2026')).toBe(2026 * 12 + 7);
  });

  it('treat a bare year as its January', () => {
    expect(periodStart('2020 - 2024')).toBe(2020 * 12);
    expect(periodEnd('2023')).toBe(2023 * 12);
  });

  it('give an undated ongoing period no start and no end', () => {
    expect(periodStart('Now')).toBeNull();
    expect(periodEnd('Now')).toBe(Number.POSITIVE_INFINITY);
    expect(periodEnd('someday')).toBe(Number.NEGATIVE_INFINITY);
  });
});

describe('milestones', () => {
  it('holds every fact once', () => {
    expect(milestones()).toHaveLength(aboutFacts().length);
    expect(new Set(milestones()).size).toBe(aboutFacts().length);
  });

  it('runs oldest first, the undated degree right after the foundation year', () => {
    expect(milestones().map((f) => f.title)).toEqual([
      'Secondary School',
      '3rd Place, Pertandingan Pembangunan Aplikasi Android',
      'Foundation in Computer Science',
      'Bachelor in Computer Science',
      'Programming Tutor',
    ]);
  });

  it('keeps every dated milestone in start order', () => {
    const starts = milestones().map((f) => periodStart(f.period)).filter((s): s is number => s !== null);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });
});

describe('formatPeriod', () => {
  it('sets ranges with an en dash', () => {
    expect(formatPeriod('Jul 2025 - Jun 2026')).toBe('Jul 2025 – Jun 2026');
    expect(formatPeriod('Now')).toBe('Now');
  });

  it('shortens full month names so every period reads in one format', () => {
    expect(formatPeriod('August 2026 - September 2026')).toBe('Aug 2026 – Sep 2026');
    expect(formatPeriod('2020 - 2024')).toBe('2020 – 2024');
  });
});
