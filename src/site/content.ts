import { achievements, education, experience, personalInfo, projects } from '../data';

/** Derived page content: what the components show, computed from data.ts. */

export const NAV = [
  { href: '#about', label: 'About' },
  { href: '#work', label: 'Work' },
  { href: '#toolkit', label: 'Toolkit' },
  { href: '#contact', label: 'Contact' },
] as const;

/** The hero's one-line pitch, from the facts the site already states. */
export const heroLead = `Computer science student at IIUM building AI, computer-vision and security-focused software.`;

/** The project the hero points at: the first live one, else the first listed. */
export const featuredProject = projects.find((p) => p.state === 'live') ?? projects[0];

/** Every skill name once, in the order the data lists them, for the marquee band. */
export const allSkills = personalInfo.skills.flatMap((g) => g.items.map((s) => s.name));

export type FactKind = 'experience' | 'education' | 'achievement';

export interface Fact {
  kind: FactKind;
  period: string;
  title: string;
  detail?: string;
}

const clean = (text: string) => text.replace(/^•\s*/, '').trim();

/** Experience, education and achievements as one list, in the order the data lists them. */
export function aboutFacts(): Fact[] {
  return [
    ...experience.map((e) => ({ kind: 'experience' as const, period: e.period, title: e.org ? `${e.title}, ${e.org}` : e.title, detail: clean(e.description) || undefined })),
    ...education.map((e) => ({ kind: 'education' as const, period: e.period, title: e.title, detail: [e.org, clean(e.description)].filter(Boolean).join(' · ') || undefined })),
    ...achievements.map((a) => ({ kind: 'achievement' as const, period: a.year, title: a.title, detail: clean(a.description) || undefined })),
  ];
}

/** Whether a period is still running ("Now", "Present"). */
export const isOngoing = (period: string) => /\b(now|present|current)\b/i.test(period);

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Every date a period names, as months since year 0 ("Jul 2025" → 2025*12+6; a bare year is its January). */
function periodMonths(period: string): number[] {
  const dates = period.matchAll(/(?:\b([a-z]{3,9})\s+)?\b((?:19|20)\d{2})\b/gi);
  return Array.from(dates, ([, month, year]) => {
    const m = month ? MONTHS.indexOf(month.slice(0, 3).toLowerCase()) : -1;
    return Number(year) * 12 + Math.max(m, 0);
  });
}

/** When a period starts, in months; null when it names no date ("Now"). */
export function periodStart(period: string): number | null {
  const months = periodMonths(period);
  return months.length ? Math.min(...months) : null;
}

/** When a period ends, in months; an ongoing period has not ended. */
export function periodEnd(period: string): number {
  if (isOngoing(period)) return Number.POSITIVE_INFINITY;
  const months = periodMonths(period);
  return months.length ? Math.max(...months) : Number.NEGATIVE_INFINITY;
}

/**
 * Where a fact sits in time. An undated entry ("Now") is placed right after the previous entry of
 * its own kind ends (the degree after the foundation year) rather than guessing a start date;
 * with nothing to follow it goes last.
 */
function sortKey(facts: Fact[], index: number): number {
  const start = periodStart(facts[index].period);
  if (start !== null) return start;
  const before = facts.slice(0, index).filter((f) => f.kind === facts[index].kind);
  const ends = before.map((f) => periodEnd(f.period)).filter(Number.isFinite);
  return ends.length ? Math.max(...ends) + 1 : Number.POSITIVE_INFINITY;
}

/** The milestones, oldest first by start date, so the line draws forward in time; ties keep data order. */
export function milestones(): Fact[] {
  // Education is listed newest first in data.ts; read each kind oldest first so "the previous
  // entry of its kind" is the earlier one.
  const facts = aboutFacts();
  const chronological = (['experience', 'education', 'achievement'] as const).flatMap((kind) => {
    const ofKind = facts.filter((f) => f.kind === kind);
    return [...ofKind].sort((a, b) => (periodStart(a.period) ?? Infinity) - (periodStart(b.period) ?? Infinity));
  });
  return chronological
    .map((fact, i) => ({ fact, i, key: sortKey(chronological, i) }))
    .sort((a, b) => a.key - b.key || a.i - b.i)
    .map(({ fact }) => fact);
}

/** Education milestones only, oldest first, for the dedicated Education timeline. */
export function educationMilestones(): Fact[] {
  return milestones().filter((f) => f.kind === 'education');
}

const FULL_MONTH = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g;

/** A period set for display: one date format (three-letter months) and an en dash between its ends. */
export const formatPeriod = (period: string) =>
  period.replace(FULL_MONTH, (month) => month.slice(0, 3)).replace(/\s+-\s+/g, ' – ');
