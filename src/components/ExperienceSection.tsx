import { StickyTimeline } from './ui/sticky-timeline';
import type { TimelineItem } from '../types/timeline';
import type {
  EducationItem,
  ExperienceItem,
} from '../data';
import { education, experience } from '../data';

function experienceToItem(item: ExperienceItem, id: string): TimelineItem {
  return {
    id,
    year: item.period,
    title: item.title,
    organization: item.org,
    description: item.description,
    tagline: item.title,
  };
}

function educationToItem(item: EducationItem, id: string): TimelineItem {
  return {
    id,
    year: item.period,
    title: item.title,
    organization: item.org,
    description: item.description,
    tagline: item.title,
  };
}

// Start year parsed from period labels ("2020 - 2024" → 2020,
// "Jul 2025 - Jun 2026" → 2025). "Now"/"Present" and anything without a
// year sort last, so newly added entries land chronologically with no
// code changes — just add them to data.ts.
function startYear(label: string): number {
  if (/^(now|present)/i.test(label.trim())) return Number.POSITIVE_INFINITY;
  const match = label.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : Number.POSITIVE_INFINITY;
}

// Past → present (oldest first). Stable sort keeps data.ts order for ties.
const timelineItems: TimelineItem[] = [
  ...education.map((item, i) => educationToItem(item, `edu-${i}`)),
  ...experience.map((item, i) => experienceToItem(item, `exp-${i}`)),
].sort((a, b) => startYear(a.year) - startYear(b.year));

export default function ExperienceSection() {
  return (
    <section id="experience" className="py-12">
      <StickyTimeline
        items={timelineItems}
        sectionTitle="Experience"
        sectionSubtitle="Roles and work that shaped how I build."
      />
    </section>
  );
}
